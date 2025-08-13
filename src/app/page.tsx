"use client";

import { useState } from 'react';
import type { Food, MealItem } from '@/types';
import { Leaf } from 'lucide-react';

import IngredientSearch from '@/components/ingredient-search';
import MealDisplay from '@/components/meal-display';
import NutritionalSummary from '@/components/nutritional-summary';
import { useToast } from "@/hooks/use-toast"

export default function Home() {
  const [mealItems, setMealItems] = useState<MealItem[]>([]);
  const { toast } = useToast()

  const handleAddItem = (food: Food, quantityInGrams: number) => {
    if (quantityInGrams <= 0) {
      toast({
        variant: "destructive",
        title: "Quantidade Inválida",
        description: "Por favor, insira uma quantidade maior que zero.",
      })
      return;
    }

    setMealItems((prevItems) => {
      const existingItemIndex = prevItems.findIndex((item) => item.id === food.id);

      if (existingItemIndex > -1) {
        // Item já existe, atualiza a quantidade
        const updatedItems = [...prevItems];
        updatedItems[existingItemIndex] = {
          ...updatedItems[existingItemIndex],
          quantity: updatedItems[existingItemIndex].quantity + quantityInGrams,
        };
        return updatedItems;
      } else {
        // Novo item, adiciona à lista
        const newItem: MealItem = { ...food, quantity: quantityInGrams };
        return [...prevItems, newItem];
      }
    });

    toast({
      title: "Item Adicionado",
      description: `${food.name} (${quantityInGrams}g) foi adicionado à sua refeição.`,
    })
  };

  const handleRemoveItem = (foodId: string) => {
     setMealItems((prevItems) => {
      const itemToRemove = prevItems.find((item) => item.id === foodId);
      if (!itemToRemove) return prevItems;

      // Remove o item específico. Como o ID pode não ser único (dados locais vs API),
      // filtramos de uma maneira que remove apenas uma ocorrência se houver duplicatas.
      const indexToRemove = prevItems.findIndex(item => item.id === foodId);
      if (indexToRemove > -1) {
        const newItems = [...prevItems];
        newItems.splice(indexToRemove, 1);
        return newItems;
      }
      return prevItems;
    });
  };
  
  const handleUpdateQuantity = (foodId: string, newQuantity: number) => {
    if (newQuantity < 0) return;
    setMealItems((prevItems) => {
       const indexToUpdate = prevItems.findIndex(item => item.id === foodId);
        if (indexToUpdate > -1) {
            const updatedItems = [...prevItems];
            updatedItems[indexToUpdate] = { ...updatedItems[indexToUpdate], quantity: newQuantity };
            return updatedItems;
        }
        return prevItems;
    });
  };

  return (
    <div className="flex min-h-screen w-full flex-col">
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
        <div className="flex items-center gap-2">
          <Leaf className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-bold tracking-tight">CalorieWise</h1>
        </div>
      </header>
      <main className="flex-1 p-4 md:p-6 lg:p-8">
        <div className="mx-auto max-w-7xl">
            <div className="mb-8 text-center">
                <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Crie Sua Refeição Perfeita</h2>
                <p className="mt-2 text-lg text-muted-foreground">Procure por ingredientes, adicione-os à sua refeição e obtenha informações nutricionais instantaneamente.</p>
            </div>

            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
              <div className="lg:col-span-1">
                <IngredientSearch onAddItem={handleAddItem} />
              </div>
              <div className="lg:col-span-2 grid gap-8">
                 <MealDisplay
                    items={mealItems}
                    onRemoveItem={handleRemoveItem}
                    onUpdateQuantity={handleUpdateQuantity}
                  />
                  <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                    <NutritionalSummary items={mealItems} />
                  </div>
              </div>
            </div>
        </div>
      </main>
    </div>
  );
}
