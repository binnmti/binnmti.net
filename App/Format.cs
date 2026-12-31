namespace CryptoCalc;

public static class Format
{
    //1以上は小数2桁まで、1未満は有効数字が残るように桁を増やす
    public static string Amount(decimal value)
    {
        var abs = Math.Abs(value);
        if (abs == 0) return "0";
        if (abs >= 1) return value.ToString("#,0.##");
        var digits = 4;
        for (var x = abs; x < 1 && digits < 16; x *= 10) digits++;
        return value.ToString("0." + new string('#', digits - 1));
    }
}
