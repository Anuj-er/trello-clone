import Header from '../../components/Header';

export default function BoardLayout({ children }) {
  return (
    <>
      <Header />
      {children}
    </>
  );
}
