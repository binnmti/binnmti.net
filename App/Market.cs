using System.Net.Http.Json;
using System.Text.Json.Serialization;

namespace CryptoCalc;

public static class Market
{
    public record Prices(List<Asset> Currencies, List<Asset> Coins);

    private record Coin(
        string Id,
        string Symbol,
        string Name,
        string Image,
        [property: JsonPropertyName("current_price")] decimal? Price);

    private record Rate(decimal Value);
    private record ExchangeRates(Dictionary<string, Rate> Rates);

    //時価総額の上位250件と、法定通貨の為替の2回だけ呼ぶ
    public static async Task<Prices> GetAsync(HttpClient http)
    {
        var coins = await http.GetFromJsonAsync<List<Coin>>("coins/markets?vs_currency=jpy&order=market_cap_desc&per_page=250&page=1") ?? [];
        var rates = (await http.GetFromJsonAsync<ExchangeRates>("exchange_rates"))!.Rates;
        return new(
            ToCurrencies(rates.ToDictionary(x => x.Key, x => x.Value.Value)),
            coins.Where(x => x.Price > 0)
                 .Select(x => new Asset(x.Id, x.Symbol.ToUpperInvariant(), x.Name, x.Image, x.Price!.Value))
                 .ToList());
    }

    //ratesは「1BTCがその通貨でいくらか」
    public static List<Asset> ToCurrencies(IReadOnlyDictionary<string, decimal> rates)
        => Currencies
            .Where(x => rates.ContainsKey(x.Code.ToLowerInvariant()))
            .Select(x => new Asset(
                "legal-" + x.Code,
                x.Symbol,
                x.Name,
                x.Code is "CAD" or "GBP" or "NGN" or "EUR" ? "" : $"img/{x.Code}.png",
                rates["jpy"] / rates[x.Code.ToLowerInvariant()]))
            .ToList();

    private static readonly (string Code, string Name, string Symbol)[] Currencies =
    [
        ("JPY", "日本円", "円"),
        ("USD", "アメリカドル", "ドル"),
        ("EUR", "ユーロ", "ユーロ"),
        ("AED", "UAEディルハム", "ディルハム"),
        ("ARS", "アルゼンチン・ペソ", "ペソ"),
        ("AUD", "オーストラリア・ドル", "ドル"),
        ("BDT", "バングラデシュ・タカ", "タカ"),
        ("BHD", "バーレーン・ディナール", "ディナール"),
        ("BMD", "バーミューダ・ドル", "ドル"),
        ("BRL", "ブラジル・レアル", "レアル"),
        ("CAD", "カナダ・ドル", "ドル"),
        ("CHF", "スイス・フラン", "フラン"),
        ("CLP", "チリ・ペソ", "ペソ"),
        ("CNY", "中国人民元", "人民元"),
        ("CZK", "チェコ・コルナ", "コルナ"),
        ("DKK", "デンマーク・クローネ", "クローネ"),
        ("GBP", "英国ポンド", "ポンド"),
        ("HKD", "香港ドル", "ドル"),
        ("HUF", "ハンガリー・フォリント", "フォリント"),
        ("IDR", "インドネシア・ルピー", "ルピー"),
        ("ILS", "イスラエル・シェケル", "シェケル"),
        ("INR", "インド・ルピー", "ルピー"),
        ("KRW", "韓国ウォン", "ウォン"),
        ("KWD", "クウェート・ディナール", "ディナール"),
        ("LKR", "スリランカ・ルピー", "ルピー"),
        ("MMK", "ミャンマー・チャット", "チャット"),
        ("MXN", "メキシコ・ペソ", "ペソ"),
        ("MYR", "マレーシア・リンギット", "リンギット"),
        ("NGN", "ナイジェリア・ナイラ", "ナイラ"),
        ("NOK", "ノルウェー・クローネ", "クローネ"),
        ("NZD", "ニュージーランド・ドル", "ドル"),
        ("PHP", "フィリピン・ペソ", "ペソ"),
        ("PKR", "パキスタン・ルピー", "ルピー"),
        ("PLN", "ポーランド・ゾロチ", "ゾロチ"),
        ("RUB", "ロシア・ルーブル", "ルーブル"),
        ("SAR", "サウジアラビア・リヤル", "リヤル"),
        ("SEK", "スウェーデン・クローナ", "クローナ"),
        ("SGD", "シンガポール・ドル", "ドル"),
        ("THB", "タイ・バーツ", "バーツ"),
        ("TRY", "トルコ・リラ", "リラ"),
        ("TWD", "新台湾ドル", "ドル"),
        ("UAH", "ウクライナ・フリヴニャ", "フリヴニャ"),
        ("VEF", "ベネズエラボリバル", "ボリバル"),
        ("VND", "ベトナム・ドン", "ドン"),
        ("ZAR", "南アフリカ・ランド", "ランド"),
    ];
}
