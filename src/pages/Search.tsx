import { getOrder } from "@/api";
import { CustomInput } from "@/components";
import { Button } from "@/components/ui/button";
import { showErrorToast } from "@/lib/toast";
import { useMutation } from "@tanstack/react-query";
import { Formik } from "formik";
import { useNavigate } from "react-router-dom";
import * as Yup from "yup";
import Logo from "@/assets/logo.png";
import CustomSelect from "@/components/CustomSelect";
import { storeKeys } from "@/lib/constants";

const Search = () => {
   const navigate = useNavigate();

   const initialValues = {
      store: "",
      orderID: ""
   };
   const validationSchema = Yup.object().shape({
      store: Yup.string().oneOf(Object.keys(storeKeys)).required(),
      orderID: Yup.string().required()
   });

   const { mutate, isPending } = useMutation({
      mutationFn: getOrder,
      onSuccess: ({ Orders }, { store }) => {
         if (!Orders.length) return showErrorToast("Unable to find order");

         const order = Orders.at(0)!;

         navigate(`/${store}/${order.id}`);
      }
   });

   return (
      <div className="h-dvh bg-[#f1f2f6] flex items-center justify-center">
         <Formik initialValues={initialValues} validationSchema={validationSchema} onSubmit={values => mutate(values)}>
            {({ values, handleChange, handleSubmit, setFieldValue }) => (
               <form onSubmit={handleSubmit} className="bg-white p-8 w-full max-w-112.5 border border-gray-150 rounded-md grid gap-6">
                  <img src={Logo} className="w-[65%] max-w-40 mx-auto" alt="" />
                  <p className="text-lg text-gray-400 text-center font-medium -mt-4">Search order to print garment tags</p>
                  <CustomSelect
                     options={Object.entries(storeKeys).map(([key, value]) => ({ label: value.name, value: key }))}
                     placeholder="Cluster"
                     label="Cluster"
                     value={values.store}
                     className="w-full"
                     onChange={value => setFieldValue("store", value)}
                  />
                  <CustomInput value={values.orderID} name="orderID" onChange={handleChange} label="Order ID" />
                  <Button disabled={isPending}>Search Order</Button>
               </form>
            )}
         </Formik>
      </div>
   );
};

export default Search;