export interface Food {
  id: string;
  name: string;
  calories: number; // por 100g
  protein: number; // por 100g
  fat: number; // por 100g
  carbs: number; // por 100g
  servingSize: number; // em gramas
  servingUnit: 'g' | 'un'; // 'g' para gramas, 'un' para unidade
  sugar?: number; // por 100g
  fiber?: number; // por 100g
  sodium?: number; // por 100g (em mg)
  iron?: number; // por 100g (em mg)
  zinc?: number; // por 100g (em mg)
  sourceServingDescription?: string; // ex: "20g"
}

export interface MealItem extends Food {
  quantity: number; // em gramas
}
