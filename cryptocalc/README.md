# CryptoCalc

仮想通貨と法定通貨を換算できる電卓。https://cryptocalc.binnmti.net

- Blazor WebAssembly だけで動く（サーバーとDBはない）
- 価格は画面を開いたときに [CoinGecko](https://www.coingecko.com/) から取る（時価総額の上位250件）

```
dotnet test Test
dotnet run --project App
```
