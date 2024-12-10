import { Sparkles } from "lucide-react";

export const CreditIncentiveMessage = () => {
  return (
    <div className="bg-gradient-to-r from-primary/10 to-primary/5 p-4 rounded-lg border border-primary/20 shadow-sm">
      <div className="flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-primary" />
        <h3 className="font-semibold text-primary">Earn Credits When You List!</h3>
      </div>
      <p className="mt-2 text-sm text-gray-600">
        Complete your listing by adding photos and receive credits that you can use to book other cars. The more detailed your listing, the better!
      </p>
    </div>
  );
};