import Header from '../../components/Header';

export default function BoardsLayout({ children }) {
  return (
    <>
      <Header />
      {children}
    </>
  );
}
