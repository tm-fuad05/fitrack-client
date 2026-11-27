import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAxiosSecure } from "./useAxios";
import Swal from "sweetalert2";
import { useGetMyUserData } from "./useUser";

export const useCheckRole = () => {
  const { data } = useGetMyUserData();
  const role = data?.role;
  const isAdmin = role === "ADMIN";
  const isTrainer = role === "TRAINER";
  return { isAdmin, isTrainer, role };
};

export const useChangeRole = () => {
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({ role, email }) => {
      const res = await axiosSecure.patch(
        `/users/change-user-role?email=${email}`,
        { role },
      );

      return res.data;
    },
    onSuccess: async (data) => {
      if (data?.success) {
        await Swal.fire({
          icon: "success",
          title: data?.message,
          showConfirmButton: false,
          timer: 1000,
        });
        queryClient.invalidateQueries({ queryKey: ["user"] });
      }
    },
  });
  return mutation;
};
