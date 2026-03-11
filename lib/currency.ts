export function convertAmount(
    amount: number,
    originalCurrency: string,
    targetCurrency: string,
    rates: Record<string, number>
): number {
    if (originalCurrency === targetCurrency) return amount;

    // If we don't have rates, we just return the amount to avoid crashes
    // Though this should ideally be handled by fetching rates immediately
    if (!rates || Object.keys(rates).length === 0) return amount;

    // Since all our rates are relatively mapped to the current `baseCurrency` in the store...
    // Wait, if it's based on USD, and we want to convert EUR to USD, USD is the base.
    // The store's baseCurrency handles this globally, so targetCurrency should always be the current baseCurrency
    // If originalCurrency != targetCurrency, and our rates map is relative to targetCurrency:

    const rateToTarget = rates[originalCurrency];
    if (!rateToTarget) return amount;

    // Since Frankfurter `rates` are "1 Base = X RateToTarget"
    // E.g., if base is USD, rates[EUR] = 0.9. 
    // Hence 1 USD = 0.9 EUR. 
    // To get USD value from EUR amount: amount / rateToTarget
    return amount / rateToTarget;
}

export function formatCurrency(amount: number, currency: string): string {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(amount);
}
