import Board from '../../../components/Board';

export const metadata = {
  title: 'Board',
};

export default async function BoardPage({ params }) {
  const { id } = await params;
  return <Board boardId={id} />;
}
