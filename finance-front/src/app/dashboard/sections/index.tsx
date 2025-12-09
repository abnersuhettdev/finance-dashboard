import { PaginationComponent } from '@/components/pagination';
import { Button } from '@/components/ui/button';
import { getSections } from '@/services/section.service';
import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { SectionsModal } from './components/sections-modal';
import { SectionsTable } from './components/sections-table';

export const Sections = () => {
  const [openModalSection, setOpenModalSection] = useState<boolean>(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [sections, setSections] = useState<[]>([]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await getSections({ page: currentPage });

      setCurrentPage(data.pagination.currentPage);
      setTotalPages(data.pagination.totalPages);
      setSections(data.sections);
    } catch (err) {
      console.error(err);
      toast.error('Erro ao buscar centros de custo');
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
            onClick={() => setOpenModalSection(true)}
          >
            <Plus />
            Novo Centro de Custo
          </Button>
        </div>

        <SectionsTable sections={sections} fetchData={fetchData} />

        <SectionsModal
          open={openModalSection}
          setOpen={setOpenModalSection}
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
