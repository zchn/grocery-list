import { useState, useEffect } from 'react'
import { Box, Stack, Input, Button, Text, Checkbox, IconButton, createToaster } from '@chakra-ui/react'
import { DeleteIcon } from '@chakra-ui/icons'
import { v4 as uuidv4 } from 'uuid'
import { doc, onSnapshot, updateDoc } from 'firebase/firestore'
import { db } from '../config/firebase'
import { GroceryList, GroceryItem } from '../types/GroceryList'

interface Props {
  listId: string
}

export function GroceryListView({ listId }: Props) {
  const [list, setList] = useState<GroceryList | null>(null)
  const [newItemName, setNewItemName] = useState('')
  const toast = createToaster()

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'lists', listId), (doc) => {
      if (doc.exists()) {
        const data = doc.data() as GroceryList
        setList({
          ...data,
          createdAt: data.createdAt instanceof Date ? data.createdAt : new Date(data.createdAt),
          updatedAt: data.updatedAt instanceof Date ? data.updatedAt : new Date(data.updatedAt),
          items: data.items.map(item => ({
            ...item,
            createdAt: item.createdAt instanceof Date ? item.createdAt : new Date(item.createdAt)
          }))
        })
      }
    })

    return () => unsubscribe()
  }, [listId])

  const addItem = async () => {
    if (!newItemName.trim()) return

    const newItem: GroceryItem = {
      id: uuidv4(),
      name: newItemName.trim(),
      completed: false,
      createdAt: new Date()
    }

    try {
      await updateDoc(doc(db, 'lists', listId), {
        items: [...(list?.items || []), newItem],
        updatedAt: new Date()
      })
      setNewItemName('')
    } catch (error) {
      toast({
        title: 'Error adding item',
        status: 'error',
        description: error,
        duration: 3000,
      })
    }
  }

  const toggleItem = async (itemId: string) => {
    if (!list) return

    const updatedItems = list.items.map(item =>
      item.id === itemId ? { ...item, completed: !item.completed } : item
    )

    try {
      await updateDoc(doc(db, 'lists', listId), {
        items: updatedItems,
        updatedAt: new Date()
      })
    } catch (error) {
      toast({
        title: 'Error updating item',
        status: 'error',
        description: error,
        duration: 3000,
      })
    }
  }

  const removeItem = async (itemId: string) => {
    if (!list) return

    const updatedItems = list.items.filter(item => item.id !== itemId)

    try {
      await updateDoc(doc(db, 'lists', listId), {
        items: updatedItems,
        updatedAt: new Date()
      })
    } catch (error) {
      toast({
        title: 'Error removing item',
        status: 'error',
        description: error,
        duration: 3000,
      })
    }
  }

  if (!list) {
    return <Text>Loading...</Text>
  }

  return (
    <Box p={4} maxW="600px" mx="auto">
      <Stack gap={4} align="stretch">
        <Box>
          <Input
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
            placeholder="Add new item"
            onKeyPress={(e) => e.key === 'Enter' && addItem()}
          />
          <Button mt={2} colorScheme="blue" onClick={addItem}>
            Add Item
          </Button>
        </Box>

        <Stack gap={2} align="stretch">
          {list.items.map((item) => (
            <Box
              key={item.id}
              p={2}
              borderWidth={1}
              borderRadius="md"
              display="flex"
              alignItems="center"
            >
              <Checkbox
                defaultChecked={item.completed}
                onChange={() => toggleItem(item.id)}
                mr={2}
              />
              <Text flex={1} textDecoration={item.completed ? 'line-through' : 'none'}>
                {item.name}
              </Text>
              <IconButton
                aria-label="Delete item"
                _icon={{ content: <DeleteIcon /> }}
                size="sm"
                onClick={() => removeItem(item.id)}
              />
            </Box>
          ))}
        </Stack>
      </Stack>
    </Box>
  )
}
