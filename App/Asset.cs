namespace CryptoCalc;

//仮想通貨も法定通貨も「1単位が何円か」だけを持てば、どの組み合わせでも換算できる
public record Asset(string Id, string Symbol, string Name, string Image, decimal Yen)
{
    public decimal Convert(decimal amount, Asset target) => amount * Yen / target.Yen;
}
