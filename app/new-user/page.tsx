import { createNewUser } from "@/utils/prismaQueries";

export default async function NewUser() {
  await createNewUser();
}
