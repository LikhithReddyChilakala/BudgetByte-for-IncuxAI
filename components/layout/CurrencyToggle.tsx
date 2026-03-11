"use client";

import { useExpenseStore } from "@/store/useExpenseStore";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { fetchExchangeRates } from "@/lib/api";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

export default function CurrencyToggle() {
    const { baseCurrency, setBaseCurrency, setRates, ratesLastFetched } = useExpenseStore();
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        // Initial fetch if no rates or older than 12 hours
        const shouldFetch = !ratesLastFetched || (Date.now() - ratesLastFetched > 12 * 60 * 60 * 1000);
        if (shouldFetch) {
            handleCurrencyChange(baseCurrency);
        }
    }, []);

    const handleCurrencyChange = async (currency: string) => {
        setIsLoading(true);
        try {
            const data = await fetchExchangeRates(currency);
            setRates(data.rates);
            setBaseCurrency(currency);
        } catch (error) {
            console.error("Failed to load exchange rates", error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Select value={baseCurrency} onValueChange={(val) => { if (val) { handleCurrencyChange(val); } }} disabled={isLoading}>
            <SelectTrigger className="w-[100px] bg-[#1A2235] border-white/5 text-[#F8FAFC] focus:ring-2 focus:ring-indigo-500/50 focus:ring-offset-0 h-9 rounded-xl outline-none transition-colors hover:border-white/20">
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <SelectValue placeholder="Currency" />}
            </SelectTrigger>
            <SelectContent className="bg-[#1A2235] border-white/5 text-[#F8FAFC] rounded-xl shadow-lg">
                <SelectItem value="USD">USD</SelectItem>
                <SelectItem value="EUR">EUR</SelectItem>
                <SelectItem value="GBP">GBP</SelectItem>
                <SelectItem value="JPY">JPY</SelectItem>
                <SelectItem value="INR">INR</SelectItem>
                <SelectItem value="CAD">CAD</SelectItem>
                <SelectItem value="AUD">AUD</SelectItem>
            </SelectContent>
        </Select>
    );
}
