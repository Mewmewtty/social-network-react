import Swal from "sweetalert2";

export const confirm = async (
  title = "Are you sure?",
  text = "This action cannot be undone"
) => {
  const result = await Swal.fire({
    title,
    text,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
    confirmButtonText: "Yes, delete",
    cancelButtonText: "Cancel"
  });
  return result.isConfirmed;
};

export const toast = (message = "Action completed") =>
  Swal.fire({
    title: message,
    icon: "success",
    timer: 1500,
    showConfirmButton: false,
    position: "top-end",
    toast: true
  });

export const errorAlert = (message = "An error ocurred") =>
  Swal.fire({
    title: "Error",
    text: message,
    icon: "error",
    confirmButtonText: "Ok"
  });