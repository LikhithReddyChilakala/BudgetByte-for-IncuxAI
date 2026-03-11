export function generateInsight(categoryTotals: Record<string, number>) {
    const categories = Object.entries(categoryTotals);

    if (!categories.length) {
        return "Log an expense to generate insights.";
    }

    const total = categories.reduce((sum, [, val]) => sum + val, 0);

    const percentages = categories.map(([cat, val]) => ({
        category: cat,
        percent: (val / total) * 100
    }));

    const largest = percentages.sort((a, b) => b.percent - a.percent)[0];

    if (largest.percent > 60) {
        if (largest.category === "Rent") {
            return "Rent is consuming most of your budget.";
        }
        return `You spent ${largest.percent.toFixed(0)}% of your budget on ${largest.category}. Consider balancing your spending.`;
    }

    if (largest.percent > 40) {
        if (largest.category === "Food") {
            return "Food spending is relatively high this week.";
        }
        return `${largest.category} is currently your largest expense category.`;
    }

    if (largest.percent < 25) {
        return "Your spending is evenly distributed across categories.";
    }

    const funSpend = percentages.find(p => p.category === "Fun");
    if (funSpend && funSpend.percent < 5) {
        return "You haven't spent much on fun recently.";
    }

    return "Your spending looks balanced this week.";
}
