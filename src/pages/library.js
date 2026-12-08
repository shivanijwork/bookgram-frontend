export async function getServerSideProps() {
  return { redirect: { destination: "/shelf", permanent: true } };
}

export default function Redirect() {
  return null;
}
