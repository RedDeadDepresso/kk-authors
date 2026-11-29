import { Navbar } from "./components/navbar";
import { Authors } from "./components/authors";
import { Toaster } from "./components/ui/sonner";

function App() {
  return (
    <>
      <Navbar />
      <div className="container mx-auto space-y-12 py-12 px-4">
        <Authors />
      </div>
      <Toaster />
    </>
  );
}

export default App;
