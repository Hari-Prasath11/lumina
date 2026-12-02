import Book from './book/Book'
import { chapters, renderPages } from './book/pages'

export default function App() {
  return <Book renderPages={renderPages} chapters={chapters} />
}
