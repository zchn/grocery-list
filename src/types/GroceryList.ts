export interface GroceryItem {
  id: string
  name: string
  completed: boolean
  createdAt: Date
}

export interface GroceryList {
  id: string
  items: GroceryItem[]
  createdAt: Date
  updatedAt: Date
}
