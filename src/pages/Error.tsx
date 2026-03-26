import { useRouteError } from "react-router-dom";

const ErrorElement = () => {
   const error = useRouteError() as Error;

   return <ErrorComponent message={error.message} />;
};

export const ErrorComponent = ({ message }) => {
   return (
      <div className="min-h-dvh flex items-center justify-center gap-4 flex-col font-semibold text-2xl">
         <p className="text-base text-slate-500">An error just occurred</p>
         <p>{message}</p>
      </div>
   );
};

export default ErrorElement;