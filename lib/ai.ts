import api from "./api";

export async function generatePlan() {
  const token = localStorage.getItem("access");

  const res = await api.post(
    "/ai_coach/generate-plan/",
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return res.data.plan;
}