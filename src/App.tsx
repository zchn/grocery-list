import { ChakraProvider, Container, Heading } from '@chakra-ui/react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { CreateList } from './components/CreateList'
import { GroceryListView } from './components/GroceryListView'
import { theme } from './theme'

function App() {
  return (
    <ChakraProvider value={{ theme }}>
      <Container maxW="container.md" py={8}>
        <Heading as="h1" mb={8} textAlign="center">
          Grocery List App
        </Heading>
        <Router>
          <Routes>
            <Route path="/" element={<CreateList />} />
            <Route path="/list/:id" element={
              <GroceryListView listId={window.location.pathname.split('/').pop() || ''} />
            } />
          </Routes>
        </Router>
      </Container>
    </ChakraProvider>
  )
}

export default App
