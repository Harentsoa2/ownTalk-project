interface Props {
  children: React.ReactNode;
};

const Layout = ({ children }: Props) => {
  return ( 
    <div className="flex min-h-svh flex-col items-center justify-center bg-[linear-gradient(135deg,#fff7f7_0%,#ffffff_48%,#ffe4e6_100%)] p-6 md:p-10">
      <div className="w-full max-w-sm md:max-w-3xl">
        {children}
      </div>
    </div>
  );
};
 
export default Layout;
