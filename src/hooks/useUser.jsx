import Swal from "sweetalert2";
import { useAxiosSecure } from "./useAxios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import useAuth from "./useAuth";

export function useGetAllUsers() {
  const axiosSecure = useAxiosSecure();

  const { data, refetch, isLoading } = useQuery({
    queryKey: ["user", "all"],
    queryFn: async () => {
      try {
        const { data } = await axiosSecure.get("/users");
        return data.data;
      } catch (error) {
        console.error(error?.response?.data?.message || error?.message);
      }
    },
  });

  return { data, refetch, isLoading };
}

export function useGetMyUserData() {
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();
  const {
    data,
    refetch,
    isLoading: isPending,
  } = useQuery({
    queryKey: ["user", "me"],
    queryFn: async () => {
      try {
        const { data } = await axiosSecure.get("/users/me");
        return data.data;
      } catch (error) {
        console.error(error?.response?.data?.message || error?.message);
      }
    },
    enabled: !!user?.email,
  });
  console.log(data);
  return { data, refetch, isLoading: isPending };
}

export function useDeleteUser() {
  const queryClient = useQueryClient();
  const axiosSecure = useAxiosSecure();

  const mutation = useMutation({
    mutationFn: async (user) => {
      const res = await axiosSecure.delete(`/users/delete/${user._id}`);
      return res.data;
    },
    onSuccess: (data, variables) => {
      if (data?.success) {
        queryClient.invalidateQueries({ queryKey: ["user"] });
        Swal.fire({
          title: "User Deleted",
          text: `${variables.name} has been erased from user list.`,
          icon: "success",
          showConfirmButton: false,
          timer: 1000,
        });
      }
    },
    onError: (error) => {
      Swal.fire({
        title: error?.response?.data?.message || error?.message,
        icon: "error",
      });
    },
  });
  return mutation;
}

export function useUpdateUser() {
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async ({ payload, email }) => {
      const res = await axiosSecure.patch(
        `/users/update?email=${email}`,
        payload,
      );

      return res.data;
    },
    onSuccess: async (data, variables) => {
      if (data.success) {
        queryClient.invalidateQueries({
          queryKey: ["user", "by-email", variables?.email],
        });
      }
    },
    onError: async (error) => {
      console.error(error?.response?.data?.message || error?.message);
      await Swal.fire("Error", "Pipeline transaction failed.", "error");
    },
  });
  return mutation;
}
