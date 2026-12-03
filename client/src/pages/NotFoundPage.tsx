import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { Button, Card, EmptyState } from '@/components/ui';

export function NotFoundPage() {
  return (
    <Card className="mx-auto mt-16 max-w-lg">
      <EmptyState
        icon={Compass}
        title="Page not found"
        description="The page you’re looking for doesn’t exist or has moved."
        action={
          <Link to="/dashboard">
            <Button tabIndex={-1}>Go to dashboard</Button>
          </Link>
        }
      />
    </Card>
  );
}
