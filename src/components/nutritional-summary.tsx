"use client";

import { useMemo } from 'react';
import type { MealItem } from '@/types';
import { Flame, Beef, Droplets, Wheat, Leaf, Utensils, Zap, Wind, ShieldCheck, Gem } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Separator } from './ui/separator';

interface NutritionalSummaryProps {
  items: MealItem[];
}

export default function NutritionalSummary({ items }: NutritionalSummaryProps) {
  const summary = useMemo(() => {
    const totals = {
      calories: 0,
      protein: 0,
      fat: 0,
      carbs: 0,
      sugar: 0,
      fiber: 0,
      sodium: 0,
      iron: 0,
      zinc: 0,
    };

    items.forEach((item) => {
      const multiplier = item.quantity / 100;
      totals.calories += item.calories * multiplier;
      totals.protein += item.protein * multiplier;
      totals.fat += item.fat * multiplier;
      totals.carbs += item.carbs * multiplier;
      totals.sugar += (item.sugar || 0) * multiplier;
      totals.fiber += (item.fiber || 0) * multiplier;
      totals.sodium += (item.sodium || 0) * multiplier;
      totals.iron += (item.iron || 0) * multiplier;
      totals.zinc += (item.zinc || 0) * multiplier;
    });

    const proteinCalories = totals.protein * 4;
    const fatCalories = totals.fat * 9;
    const carbsCalories = totals.carbs * 4;
    const totalMacroCalories = proteinCalories + fatCalories + carbsCalories;

    return {
      ...totals,
      proteinPercent: totalMacroCalories > 0 ? (proteinCalories / totalMacroCalories) * 100 : 0,
      fatPercent: totalMacroCalories > 0 ? (fatCalories / totalMacroCalories) * 100 : 0,
      carbsPercent: totalMacroCalories > 0 ? (carbsCalories / totalMacroCalories) * 100 : 0,
    };
  }, [items]);

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <Flame className="text-primary"/>
            Resumo da Refeição
        </CardTitle>
        <CardDescription>Valores nutricionais totais para sua refeição.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center">
            <p className="text-sm text-muted-foreground">Total de Calorias</p>
            <p className="text-5xl font-bold tracking-tighter text-primary">
                {summary.calories.toFixed(0)}
            </p>
            <p className="text-sm text-muted-foreground">kcal</p>
        </div>
        <div className="space-y-3 pt-2">
            <MacroProgress
                icon={Beef}
                label="Proteína"
                value={summary.protein}
                percentage={summary.proteinPercent}
                color="bg-red-500"
            />
            <MacroProgress
                icon={Droplets}
                label="Gordura"
                value={summary.fat}
                percentage={summary.fatPercent}
                color="bg-yellow-500"
            />
             <MacroProgress
                icon={Wheat}
                label="Carboidratos"
                value={summary.carbs}
                percentage={summary.carbsPercent}
                color="bg-blue-500"
            />
        </div>
      </CardContent>
      <CardFooter className="flex flex-col items-start gap-4 p-6 pt-4">
          <Separator />
          <div className="w-full space-y-2">
            <h4 className="font-medium">Outros Nutrientes</h4>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                <NutrientDetail icon={Wind} label="Açúcares" value={summary.sugar} unit="g" />
                <NutrientDetail icon={Leaf} label="Fibras" value={summary.fiber} unit="g" />
                <NutrientDetail icon={Zap} label="Sódio" value={summary.sodium} unit="mg" precision={0} />
                <NutrientDetail icon={ShieldCheck} label="Ferro" value={summary.iron} unit="mg" />
                <NutrientDetail icon={Gem} label="Zinco" value={summary.zinc} unit="mg" />
            </div>
          </div>
      </CardFooter>
    </Card>
  );
}

interface MacroProgressProps {
    icon: React.ElementType;
    label: string;
    value: number;
    percentage: number;
    color: string;
}

function MacroProgress({ icon: Icon, label, value, percentage, color }: MacroProgressProps) {
    return (
        <div>
            <div className="flex items-center justify-between text-sm mb-1">
                <div className="flex items-center gap-2 font-medium">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                    <span>{label}</span>
                </div>
                <span className="font-mono text-muted-foreground">{value.toFixed(1)}g</span>
            </div>
            <Progress value={percentage} indicatorClassName={color} />
        </div>
    )
}

interface NutrientDetailProps {
    icon: React.ElementType;
    label: string;
    value: number;
    unit: string;
    precision?: number;
}

function NutrientDetail({ icon: Icon, label, value, unit, precision = 1 }: NutrientDetailProps) {
    return (
        <div className="flex justify-between items-center">
             <div className="flex items-center gap-2">
                <Icon className="h-4 w-4 text-muted-foreground" />
                <span>{label}</span>
            </div>
            <span className="font-mono text-muted-foreground">{value.toFixed(precision)}{unit}</span>
        </div>
    )
}
