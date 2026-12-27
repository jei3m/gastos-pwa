import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import {
  editCategory,
  deleteCategory,
} from '@/features/categories/categories.tq.functions';
import { editCategorySchema } from '@/features/categories/categories.schema';
import { toast } from '@/lib/toast';
import {
  Ellipsis,
  Loader,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { categoryByIDQueryOptions } from '@/features/categories/categories.tq.options';
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { categoryTypes } from '@/lib/data';
import { Textarea } from '@/components/ui/textarea';
import IconPicker from '@/components/custom/icon-picker';
import CustomAlertDialog from '@/components/custom/custom-alert-dialog';
import PageHeaderSection from '@/components/custom/page-header-section';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

export default function CategoryDetailPage() {
  const navigate = useNavigate();
  const params = useParams();
  const queryClient = useQueryClient();
  const id = params.id as string;
  const [isViewMode, setIsViewMode] =
    useState<boolean>(true);
  const [deleteDialogOpen, setDeleteDialogOpen] =
    useState<boolean>(false);

  const form = useForm<z.infer<typeof editCategorySchema>>({
    resolver: zodResolver(editCategorySchema),
    defaultValues: {
      name: '',
      type: '',
      icon: '',
      description: '',
    },
  });

  const transactionType = useWatch({
    control: form.control,
    name: 'type',
  });

  const {
    mutate: editCategoryMutation,
    isPending: isEditCategoryPending,
  } = useMutation({
    mutationFn: (
      values: z.infer<typeof editCategorySchema>
    ) => editCategory(id, values),
    onSuccess: (data) => {
      void queryClient.invalidateQueries({
        queryKey: categoryByIDQueryOptions(id).queryKey,
      });
      toast.success(
        (data as { responseMessage: string })
          .responseMessage
      );
      form.reset();
      void navigate('/settings/categories');
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const {
    mutate: deleteCategoryMutation,
    isPending: isDeleteCategoryPending,
  } = useMutation({
    mutationFn: (id: string) => deleteCategory(id),
    onSuccess: (data) => {
      void queryClient.invalidateQueries({
        queryKey: categoryByIDQueryOptions(id).queryKey,
      });
      toast.success(
        (data as { responseMessage: string })
          .responseMessage
      );
      void navigate('/settings/categories');
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  async function onSubmit(
    values: z.infer<typeof editCategorySchema>
  ) {
    editCategoryMutation(values);
  }

  const {
    data,
    isPending: isCategoryPending,
    error: categoryError,
  } = useQuery(categoryByIDQueryOptions(id));

  useEffect(() => {
    if (categoryError) {
      toast.error(categoryError.message);
    }
    if (!data || isCategoryPending) return;
    form.reset({
      name: data.name,
      icon: data.icon,
      type: data.type || 'expense',
      description: data.description || '',
    });
  }, [categoryError, data, isCategoryPending, form]);

  useEffect(() => {
    if (form?.formState?.errors?.type?.message) {
      toast.error(form?.formState?.errors?.type?.message);
      console.error(form?.formState?.errors?.type?.message);
    }
  }, [form?.formState?.errors?.type?.message]);

  const isLoading = useMemo(() => {
    return (
      isEditCategoryPending ||
      isDeleteCategoryPending ||
      isCategoryPending
    );
  }, [
    isCategoryPending,
    isDeleteCategoryPending,
    isEditCategoryPending,
  ]);

  const isEditing = !isViewMode;

  const isDisabled = isLoading || !isEditing;

  return (
    <main className="flex flex-col space-y-4 p-3">
      <Form {...form}>
        <PageHeaderSection
          title={
            isEditing ? 'Edit Category' : 'Category Details'
          }
          secondaryAction={
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="default"
                    size="icon"
                    className="rounded-full"
                    disabled={isLoading}
                    aria-label="Category actions"
                  >
                    <Ellipsis className="size-6" />
                  </Button>
                }
              />
              <DropdownMenuContent align="end">
                {isViewMode ? (
                  <DropdownMenuItem
                    onClick={() => setIsViewMode(false)}
                  >
                    <Pencil className="size-4 md:size-5" />{' '}
                    Edit
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem
                    onClick={() => setIsViewMode(true)}
                  >
                    <X className="size-4 md:size-5" /> Stop
                    editing
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => setDeleteDialogOpen(true)}
                >
                  <Trash2 className="size-4 md:size-5" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          }
        />
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col space-y-4"
        >
          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Tabs
                    value={field.value.toLowerCase()}
                    onValueChange={field.onChange}
                    className="-mt-1"
                  >
                    <TabsList
                      className={cn(
                        'bg-white border-2 w-full h-10',
                        !isEditing &&
                          'bg-gray-50 border-dashed border-gray-300'
                      )}
                    >
                      {categoryTypes.map((type, index) => (
                        <TabsTrigger
                          value={type.toLowerCase()}
                          key={index}
                          disabled={isDisabled}
                          className={`text-md
														${
                              field.value.toLowerCase() ===
                              'expense'
                                ? 'data-active:bg-red-400'
                                : 'data-active:bg-green-300'
                            }`}
                        >
                          {type}
                        </TabsTrigger>
                      ))}
                    </TabsList>
                  </Tabs>
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="icon"
            render={({ field }) => (
              <FormItem className="m-auto mb-4 flex flex-col justify-center items-center">
                <FormLabel className="text-md font-medium">
                  Category Icon
                </FormLabel>
                <FormControl>
                  <IconPicker
                    value={field.value}
                    onChange={field.onChange}
                    type={transactionType}
                    readOnly={!isEditing}
                  />
                </FormControl>
                <FormMessage className="text-center" />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="name"
            disabled={isDisabled}
            render={({ field }) => (
              <FormItem className="-space-y-1">
                <FormLabel className="text-md font-medium">
                  Category Name
                </FormLabel>
                <FormControl>
                  <Input
                    required
                    placeholder="Category Name..."
                    {...field}
                    readOnly={!isEditing}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="description"
            disabled={isDisabled}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-md font-medium">
                  Description
                </FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Description..."
                    {...field}
                    readOnly={!isEditing}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          {isEditing && (
            <div className="flex flex-row justify-between">
              <Button
                onClick={() => navigate(-1)}
                className="bg-red-500"
                disabled={isDisabled}
                type="button"
              >
                Cancel
              </Button>
              <Button
                className="space-x-2"
                type="submit"
                disabled={isDisabled}
              >
                {isLoading && (
                  <Loader className="animate-spin" />
                )}
                Submit
              </Button>
            </div>
          )}
        </form>
      </Form>
      <CustomAlertDialog
        isDisabled={isLoading}
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Are you sure?"
        description={
          <>
            This will permanently delete this category.{' '}
            <br /> <br />
            If there are existing transactions associated
            with this category, please delete them first.
          </>
        }
        confirmMessage="Yes, I'm sure"
        onConfirm={() => deleteCategoryMutation(id)}
      />
    </main>
  );
}
