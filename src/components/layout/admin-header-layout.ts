export const adminHeaderLayout = {
  header: 'border-b-2 border-black bg-white px-4 py-3 sm:px-6 sm:py-4 sticky top-0 z-30',
  content: 'flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between',
  actions: 'grid w-full grid-cols-2 gap-3 sm:flex sm:w-auto sm:flex-wrap sm:items-center lg:justify-end',
  status: 'col-span-2 min-w-0 sm:col-span-1',
  action: 'w-full sm:w-auto',
} as const;
