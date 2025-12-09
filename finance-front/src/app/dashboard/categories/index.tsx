import { PaginationComponent } from '@/components/pagination';
import { Button } from '@/components/ui/button';
import { getCategories } from '@/services/category.service';
import { Category } from '@/types/category';
import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { CategoriesModal } from './components/categories-modal';
import { CategoriesTable } from './components/categories-table';

export const Categories = () => {
  const [openModalCategory, setOpenModalCategory] = useState<boolean>(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await getCategories({ page: currentPage });

      setCurrentPage(data.pagination.currentPage);
      setTotalPages(data.pagination.totalPages);
      setCategories(data.categories);
    } catch (err) {
      console.error(err);
      toast.error('Erro ao buscar categorias');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [currentPage]);

  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="flex justify-end">
          <Button
            className="bg-purple-500 hover:bg-purple-600 cursor-pointer"
            onClick={() => setOpenModalCategory(true)}
          >
            <Plus />
            Nova Categoria
          </Button>
        </div>

        <CategoriesTable categories={categories} fetchData={fetchData} />

        <CategoriesModal
          open={openModalCategory}
          setOpen={setOpenModalCategory}
          fetchData={fetchData}
        />

        <PaginationComponent
          currentPage={currentPage}
          totalPages={totalPages}
          loading={loading}
          onPageChange={setCurrentPage}
        />
      </div>
    </>
  );
};
