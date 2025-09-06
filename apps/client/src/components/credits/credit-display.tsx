import { t } from "@lingui/macro";
import { Coins, CreditCard } from "@phosphor-icons/react";
import { Button, TooltipProvider } from "@reactive-resume/ui";
import { Tooltip } from "@reactive-resume/ui";
import { useState } from "react";
import { useNavigate } from "react-router";

import { useUser } from "@/client/services/user";

export const CreditDisplay = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  const [isHovered, setIsHovered] = useState(false);

  const credits = user?.credits ?? 0;
  const hasLowCredits = credits < 5;

  const handleBuyCredits = () => {
    void navigate("/dashboard/credits");
  };

  return (
    <TooltipProvider>
      <div className="flex items-center gap-2">
        <Tooltip
          content={
            hasLowCredits
              ? `${t`Você tem ${credits} créditos`} - ${t`Créditos baixos! Compre mais para continuar criando.`}`
              : t`Você tem ${credits} créditos`
          }
        >
          <div
            className={`flex items-center gap-1 rounded-full px-3 py-1 transition-all ${
              hasLowCredits
                ? "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300"
                : "bg-primary/10 text-primary"
            }`}
            onMouseEnter={() => {
              setIsHovered(true);
            }}
            onMouseLeave={() => {
              setIsHovered(false);
            }}
          >
            <Coins size={18} weight={isHovered ? "fill" : "regular"} className="transition-all" />
            <span className="font-medium">{credits}</span>
          </div>
        </Tooltip>

        {hasLowCredits && (
          <Button size="sm" variant="primary" className="gap-1" onClick={handleBuyCredits}>
            <CreditCard size={16} />
            {t`Comprar`}
          </Button>
        )}
      </div>
    </TooltipProvider>
  );
};

// Component to show credit cost for actions
type CreditCostProps = {
  cost: number;
  action: string;
};

export const CreditCost = ({ cost }: CreditCostProps) => {
  const { user } = useUser();
  const hasEnoughCredits = (user?.credits ?? 0) >= cost;

  return (
    <div
      className={`inline-flex items-center gap-1 text-sm ${
        hasEnoughCredits ? "text-gray-600 dark:text-gray-400" : "text-red-600 dark:text-red-400"
      }`}
    >
      <Coins size={14} />
      <span>
        {cost} {cost > 1 ? t`créditos` : t`crédito`}
      </span>
      {!hasEnoughCredits && <span className="text-xs">({t`insuficiente`})</span>}
    </div>
  );
};
