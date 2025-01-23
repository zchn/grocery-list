import { useState } from 'react'
import { Box, Button, createToaster } from '@chakra-ui/react'
import { collection, addDoc } from 'firebase/firestore'
import { db } from '../config/firebase'
import { useNavigate } from 'react-router-dom'

export function CreateList() {
  const [isCreating, setIsCreating] = useState(false)
  const navigate = useNavigate()
  const toast = createToaster()

  const createList = async () => {
    setIsCreating(true)
    try {
      const docRef = await addDoc(collection(db, 'lists'), {
        items: [],
        createdAt: new Date(),
        updatedAt: new Date()
      })
      navigate(`/list/${docRef.id}`)
    } catch (error) {
      toast({
        title: 'Error creating list',
        status: 'error',
        description: error,
        duration: 3000,
      })
      setIsCreating(false)
    }
  }

  return (
    <Box p={4} textAlign="center">
      <Button
        colorScheme="blue"
        onClick={createList}
        _loading={isCreating}
        size="lg"
      >
        Create New Grocery List
      </Button>
    </Box>
  )
}
