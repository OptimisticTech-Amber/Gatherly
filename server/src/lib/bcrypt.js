import bcrypt from "bcrypt";

export const HashPassword = async (password) => {
  try {
    const hashpassword = await bcrypt.hash(password, 12);
    return hashpassword;
  } catch (error) {
    console.error("Failed to HashPassword", error);
    throw error;
  }
};

export const ComparePassword = async (password, hashpassword) => {
  try {
    const comparepass = await bcrypt.compare(password, hashpassword);
    return comparepass;
  } catch (error) {
    console.error("failed to comparepassword", error);
    throw error;
  }
};
