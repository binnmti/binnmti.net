namespace CryptoCalc;

[TestClass]
public class CalculatorCalcTest
{
    [TestMethod]
    [DataRow(new[] { "1", "+", "×", "2", "=", "±" }, -2)]
    [DataRow(new[] { "1", "+", "×", "2", "=" }, 2)]
    [DataRow(new[] { "1", "+", "+", "2", "=" }, 3)]
    [DataRow(new[] { "1", "+", "+", "2", "=", "=" }, 3)]
    [DataRow(new[] { "1", "0", "±", }, -10)]
    [DataRow(new[] { "1", "0", "±", "+", "2", "=", }, -8)]
    [DataRow(new[] { "1", "0", "±", "±", "+", "2", "=", }, 12)]
    [DataRow(new[] { "1", "±", "0", "+", "2", }, 2)]
    [DataRow(new[] { "1", "0", "☒", }, 1)]
    [DataRow(new[] { "3", "+", "=", }, 6)]
    [DataRow(new[] { "1", "2", "+", "1", "2", "=", "1", "2", }, 12)]
    [DataRow(new[] { "1", "2", "3" }, 123)]
    [DataRow(new[] { "1", "2", "+" }, 12)]
    [DataRow(new[] { "1", "2", "+", "2", "1", "+" }, 33)]
    [DataRow(new[] { "1", "+", "2", "=" }, 3)]
    [DataRow(new[] { "1", "-", "2", "=" }, -1)]
    [DataRow(new[] { "2", "×", "3", "=" }, 6)]
    [DataRow(new[] { "6", "÷", "2", "=" }, 3)]
    [DataRow(new[] { "1", "2", "+", "2", "1" }, 21)]
    [DataRow(new[] { "☒", }, 0)]
    [DataRow(new[] { "1", ".", ".", "5" }, 1.5)]
    [DataRow(new[] { "1", ".", "5", "+", ".", "5", "=" }, 2)]
    public void TestAdd(string[] input, double expected)
    {
        // Arrange
        var calc = new Calc();

        // Act
        foreach (var str in input)
        {
            calc.Input(str);
        }

        // Assert
        Assert.AreEqual((decimal)expected, calc.CurrentNumber);
    }
}
[TestClass]
public class CalcTypingTest
{
    private static Calc Input(Calc calc, params string[] input)
    {
        foreach (var str in input) calc.Input(str);
        return calc;
    }

    [TestMethod]
    [DataRow(new[] { "1", "." }, "1.")]
    [DataRow(new[] { ".", "0", "5" }, "0.05")]
    [DataRow(new[] { "1", "±" }, "-1")]
    [DataRow(new[] { "1", "+" }, "")]
    public void TestTyping(string[] input, string expected) => Assert.AreEqual(expected, Input(new Calc(), input).Typing);

    //換算した直後の数字は打ち直し、演算子はその金額から続ける
    [TestMethod]
    [DataRow(new[] { "5" }, 5)]
    [DataRow(new[] { "×", "2", "=" }, 25)]
    public void TestAfterChange(string[] input, double expected)
    {
        var calc = new Calc();
        calc.Change(12.5m);

        Assert.AreEqual((decimal)expected, Input(calc, input).CurrentNumber);
    }
}

[TestClass]
public class MarketTest
{
    //1BTCがその通貨でいくらか、から「1単位が何円か」を作る
    [TestMethod]
    public void TestToCurrencies()
    {
        var currencies = Market.ToCurrencies(new Dictionary<string, decimal> { ["jpy"] = 8000000, ["usd"] = 50000, ["aud"] = 80000, ["ars"] = 80000000 });
        var yen = currencies.ToDictionary(x => x.Id, x => x.Yen);

        Assert.AreEqual(1m, yen["legal-JPY"]);
        Assert.AreEqual(160m, yen["legal-USD"]);
        Assert.AreEqual(100m, yen["legal-AUD"]);
        Assert.AreEqual(0.1m, yen["legal-ARS"]);
    }

    [TestMethod]
    [DataRow(0, "0")]
    [DataRow(1234.567, "1,234.57")]
    [DataRow(0.000072, "0.000072")]
    public void TestAmount(double value, string expected) => Assert.AreEqual(expected, Format.Amount((decimal)value));
}
