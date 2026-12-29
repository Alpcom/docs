import { HOME_URL } from '@/features/auth';

const Page = () => {
  window.location.replace(
    `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}${HOME_URL}`,
  );
};

export default Page;
