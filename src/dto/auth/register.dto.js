
const registerDTO = (user) => {
  return {
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    password: user.password,
  };
};

export default registerDTO;
