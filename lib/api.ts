import { CurrencyRates } from "@/types/expense";

export async function fetchExchangeRates(baseCurrency: string): Promise<CurrencyRates> {
    const res = await fetch(`/api/rates?from=${baseCurrency}`);
    if (!res.ok) {
        throw new Error("Failed to fetch rates via proxy");
    }
    return res.json();
}
