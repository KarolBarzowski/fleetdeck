import { AppRoutes } from '@enums/routes';
import { Link } from 'react-router';

const NotFoundPage = () => {
  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <h1 className="text-4xl font-bold">Nie znaleziono!</h1>
      <p className="mt-4 text-lg">
        Przykro nam, nie mogliśmy znaleźć tej strony. Sprawdź adres URL lub wróć do
        <Link to={AppRoutes.Home} className="text-blue-500 hover:underline">
          {' '}
          strony głównej
        </Link>
        .
      </p>
    </div>
  );
};

export default NotFoundPage;
