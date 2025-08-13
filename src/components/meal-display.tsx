"use client";

import type { MealItem } from '@/types';
import { Trash2, Utensils } from 'lucide-react';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface MealDisplayProps {
  items: MealItem[];
  onRemoveItem: (foodId: string) => void;
  onUpdateQuantity: (foodId: string, newQuantity: number) => void;
}

export default function MealDisplay({ items, onRemoveItem, onUpdateQuantity }: MealDisplayProps) {

  const calculateItemCalories = (item: MealItem) => {
    return ((item.calories / 100) * item.quantity).toFixed(0);
  }

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <Utensils className="text-primary"/>
            Refeição Atual
        </CardTitle>
        <CardDescription>Revise e ajuste os ingredientes da sua refeição.</CardDescription>
      </CardHeader>
      <CardContent>
        {items.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ingrediente</TableHead>
                <TableHead className="w-32">Quantidade (g)</TableHead>
                <TableHead className="text-right">Calorias</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item, index) => (
                <TableRow key={`${item.id}-${index}`}>
                  <TableCell className="font-medium flex items-center gap-2">
                    {item.name}
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      value={item.quantity}
                      onChange={(e) => onUpdateQuantity(item.id, parseInt(e.target.value, 10))}
                      className="h-8"
                      min="0"
                    />
                  </TableCell>
                  <TableCell className="text-right">{calculateItemCalories(item)} kcal</TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onRemoveItem(item.id)}
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      aria-label={`Remover ${item.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="flex h-40 items-center justify-center rounded-md border-2 border-dashed">
            <p className="text-muted-foreground">Sua refeição está vazia.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
