import { Link } from "react-router-dom";
import { Map, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="text-center">
        <Map className="h-20 w-20 mx-auto mb-6 text-muted-foreground opacity-50" />
        <h1 className="mb-2 text-6xl font-bold text-foreground">404</h1>
        <p className="mb-6 text-xl text-muted-foreground">This area hasn't been mapped yet</p>
        <Button asChild>
          <Link to="/" className="gap-2">
            <Home className="h-4 w-4" />
            Back to Map
          </Link>
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
