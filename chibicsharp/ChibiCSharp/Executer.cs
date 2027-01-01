using System.Diagnostics;
using System.Runtime.CompilerServices;

namespace ChibiCSharp;

// CodeGenerator が出すILだけを解釈して実行する
public static class Executer
{
    private static readonly TimeSpan Limit = TimeSpan.FromSeconds(5);

    private record Instruction(string Op, int Value, string Name);

    private class Method
    {
        public List<Instruction> Body { get; } = [];
        public Dictionary<string, int> Labels { get; } = [];
        public int Parameters { get; init; }
        public int Locals { get; set; }
    }

    public static string Run(string assembly)
    {
        try
        {
            var methods = Load(assembly);
            return Call(methods, methods["main"], [], Stopwatch.StartNew()).ToString();
        }
        catch (TimeoutException)
        {
            return "5秒で終わらなかったので止めました";
        }
        catch (InsufficientExecutionStackException)
        {
            return "関数の呼び出しが深すぎるので止めました";
        }
        catch (Exception)
        {
            return "実行できないコードです";
        }
    }

    private static Dictionary<string, Method> Load(string assembly)
    {
        var methods = new Dictionary<string, Method>();
        var method = new Method();
        foreach (var line in assembly.Split('\n', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries))
        {
            var words = line.Split(' ', 2);
            var arg = words.ElementAtOrDefault(1) ?? "";
            if (words[0] == ".method") methods[NameOf(arg)] = method = new Method { Parameters = arg[arg.IndexOf('(')..].Split("int32").Length - 1 };
            else if (words[0] == ".locals") method.Locals++;
            else if (line.EndsWith(':')) method.Labels[line[..^1]] = method.Body.Count;
            else if (words[0] == "call") method.Body.Add(new("call", 0, NameOf(arg)));
            else if (char.IsLetter(line[0])) method.Body.Add(new(words[0], int.TryParse(arg, out var value) ? value : 0, arg));
        }
        return methods;
    }

    // "static int32 Add(int32, int32) cil managed {" → "Add"
    private static string NameOf(string signature) => signature[..signature.IndexOf('(')].Split(' ')[^1];

    private static int Call(Dictionary<string, Method> methods, Method method, int[] args, Stopwatch time)
    {
        RuntimeHelpers.EnsureSufficientExecutionStack();
        var locals = new int[method.Locals];
        var stack = new Stack<int>();
        for (var i = 0; ; i++)
        {
            var (op, value, name) = method.Body[i];
            switch (op)
            {
                case "ldc.i4": stack.Push(value); break;
                case "ldloc": stack.Push(locals[value]); break;
                case "stloc": locals[value] = stack.Pop(); break;
                case "ldarg": stack.Push(args[value]); break;
                case "pop": stack.Pop(); break;
                case "ret": return stack.Pop();
                case "brfalse.s":
                    if (stack.Pop() == 0) i = method.Labels[name] - 1;
                    break;
                case "br.s":
                    ThrowIfTimeout(time);
                    i = method.Labels[name] - 1;
                    break;
                case "call":
                    ThrowIfTimeout(time);
                    var callee = methods[name];
                    var values = new int[callee.Parameters];
                    for (var n = values.Length - 1; n >= 0; n--) values[n] = stack.Pop();
                    stack.Push(Call(methods, callee, values, time));
                    break;
                default:
                    var right = stack.Pop();
                    var left = stack.Pop();
                    stack.Push(op switch
                    {
                        "add" => left + right,
                        "sub" => left - right,
                        "mul" => left * right,
                        "div" => left / right,
                        "ceq" => left == right ? 1 : 0,
                        "clt" => left < right ? 1 : 0,
                        "cgt" => left > right ? 1 : 0,
                        _ => throw new NotSupportedException(op),
                    });
                    break;
            }
        }
    }

    private static void ThrowIfTimeout(Stopwatch time)
    {
        if (time.Elapsed > Limit) throw new TimeoutException();
    }
}
