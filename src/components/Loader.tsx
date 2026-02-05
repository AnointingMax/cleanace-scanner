import { cn } from "@/lib/utils";
import Logo from "@/assets/logo.png"

type Props = {
   className?: string;
};

const Loader = ({ className }: Props) => {

   return (
      <div
         className={cn(
            "flex flex-col min-h-[50vh] w-full justify-center items-center animate-pulse",
            className,
         )}
      >
         <img src={Logo} className="w-[65%] max-w-62.5" alt="" />
      </div>
   );
};

export default Loader;