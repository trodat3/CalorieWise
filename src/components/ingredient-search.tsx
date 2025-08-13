"use client";

import { useState, useCallback } from 'react';
import type { Food } from '@/types';
import { Search, PlusCircle, Loader2 } from 'lucide-react';
import { useDebounce } from 'use-debounce';
import { FOOD_DATA as localFoodData } from '@/lib/data';


import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useToast } from "@/hooks/use-toast"

interface IngredientSearchProps {
  onAddItem: (food: Food, quantity: number) => void;
}

export default function IngredientSearch({ onAddItem }: IngredientSearchProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<Food[]>([]);
  const [selectedFood, setSelectedFood] = useState<Food | null>(null);
  const [quantity, setQuantity] = useState<number>(100);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSearch = useCallback(async (term: string) => {
    if (term.length < 2) {
      setSearchResults([]);
      return;
    }
    setIsLoading(true);
    setSelectedFood(null);

    // Search local data first
    const lowerCaseTerm = term.toLowerCase();
    const localResults = localFoodData.filter(food =>
      food.name.toLowerCase().includes(lowerCaseTerm)
    );


    try {
      // Fetching from Open Food Facts
      const response = await fetch(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${term}&search_simple=1&action=process&json=1&page_size=20&lc=pt`);
      if (!response.ok) {
        throw new Error('A resposta da rede não foi boa');
      }
      const data = await response.json();
      const apiFoods: Food[] = data.products.map((product: any) => {
        const name = product.product_name;
        const brand = product.brands || '';
        const displayName = brand ? `${brand} - ${name}` : name;
        const nutriments = product.nutriments || {};
        
        return {
            id: product.code,
            name: displayName,
            calories: Number(nutriments['energy-kcal_100g'] || nutriments['energy-kcal-value_100g'] || 0),
            protein: Number(nutriments.proteins_100g || 0),
            fat: Number(nutriments.fat_100g || 0),
            carbs: Number(nutriments.carbohydrates_100g || 0),
            sugar: Number(nutriments.sugars_100g || 0),
            fiber: Number(nutriments.fiber_100g || 0),
            sodium: Number(nutriments.sodium_100g || 0) * 1000, // convert g to mg
            iron: Number(nutriments.iron_100g || 0) * 1000, // convert g to mg
            zinc: Number(nutriments.zinc_100g || 0) * 1000, // convert g to mg
            servingSize: 100,
            servingUnit: 'g',
        }
      }).filter((food: Food) => food.name && food.id && food.calories > 0);
      
      setSearchResults([...localResults, ...apiFoods]);

    } catch (error) {
      console.error("Falha ao buscar dados de alimentos:", error);
      toast({
        variant: "destructive",
        title: "Busca Falhou",
        description: "Não foi possível obter dados do Open Food Facts. Mostrando resultados locais.",
      })
      setSearchResults(localResults);
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const [debouncedSearch] = useDebounce(handleSearch, 500);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const term = e.target.value;
      setSearchTerm(term);
      debouncedSearch(term);
  }

  const handleAddItemClick = () => {
    if (selectedFood) {
      onAddItem(selectedFood, quantity);
    }
  };
  
  const handleSelectFood = (food: Food) => {
    setSelectedFood(food);
    setQuantity(100); // Default to 100g for any selected item
  }

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle>Encontrar Ingredientes</CardTitle>
        <CardDescription>Procure por um item para adicionar à sua refeição.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Ex: Maçã, Peito de Frango, etc."
            value={searchTerm}
            onChange={handleInputChange}
            className="pl-8"
          />
        </div>
        <ScrollArea className="h-64 w-full rounded-md border">
          <div className="p-4">
            {isLoading ? (
                <div className="flex items-center justify-center p-4">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
            ) : searchResults.length > 0 ? (
              searchResults.map((food, index) => (
                <div key={`${food.id}-${index}`}>
                  <button
                    onClick={() => handleSelectFood(food)}
                    className={`flex w-full items-center gap-3 rounded-md p-2 text-left text-sm transition-colors hover:bg-accent ${selectedFood?.id === food.id ? 'bg-accent' : ''}`}
                  >
                    <span className="flex-1">{food.name}</span>
                  </button>
                  {index < searchResults.length - 1 && <Separator className="my-1" />}
                </div>
              ))
            ) : (
              <p className="p-2 text-center text-sm text-muted-foreground">
                {searchTerm.length < 2 ? "Digite pelo menos 2 caracteres para pesquisar." : "Nenhum resultado encontrado."}
              </p>
            )}
          </div>
        </ScrollArea>

        {selectedFood && (
          <Card className="bg-background/50">
             <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    {selectedFood.name}
                </CardTitle>
                <CardDescription>
                    Informações nutricionais por 100g
                </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <p>Calorias: <span className="font-medium">{selectedFood.calories.toFixed(0)} kcal</span></p>
                <p>Proteína: <span className="font-medium">{selectedFood.protein.toFixed(1)}g</span></p>
                <p>Gordura: <span className="font-medium">{selectedFood.fat.toFixed(1)}g</span></p>
                <p>Carboidratos: <span className="font-medium">{selectedFood.carbs.toFixed(1)}g</span></p>
                {selectedFood.sugar !== undefined && <p>Açúcares: <span className="font-medium">{selectedFood.sugar.toFixed(1)}g</span></p>}
                {selectedFood.fiber !== undefined && <p>Fibras: <span className="font-medium">{selectedFood.fiber.toFixed(1)}g</span></p>}
                {selectedFood.sodium !== undefined && <p>Sódio: <span className="font-medium">{selectedFood.sodium.toFixed(0)}mg</span></p>}
                {selectedFood.iron !== undefined && <p>Ferro: <span className="font-medium">{selectedFood.iron.toFixed(1)}mg</span></p>}
                {selectedFood.zinc !== undefined && <p>Zinco: <span className="font-medium">{selectedFood.zinc.toFixed(1)}mg</span></p>}
              </div>
            </CardContent>
            <CardFooter className="flex items-center gap-4">
                <div className="flex-1">
                    <label htmlFor="quantity" className="text-sm font-medium">Quantidade (g)</label>
                    <Input
                        id="quantity"
                        type="number"
                        value={quantity}
                        onChange={(e) => setQuantity(Number(e.target.value))}
                        min="0"
                        className="mt-1"
                    />
                </div>
                <Button onClick={handleAddItemClick} className="mt-5 self-end" aria-label="Adicionar à Refeição">
                    <PlusCircle />
                    Adicionar
                </Button>
            </CardFooter>
          </Card>
        )}
      </CardContent>
    </Card>
  );
}
