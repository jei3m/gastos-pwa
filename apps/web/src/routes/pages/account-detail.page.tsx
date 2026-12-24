import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { TypographyH3 } from '@/components/custom/typography';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  createAccountSchema,
  updateAccountSchema,
} from '@/features/accounts/accounts.schema';
import {
  deleteAccount,
  editAccount,
} from '@/features/accounts/accounts.tq.functions';
import z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { ChevronLeft, Loader, Trash2 } from 'lucide-react';
import { toast } from '@/lib/toast';
import { ApiError } from '@/lib/api';
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { accountByIDQueryOptions } from '@/features/accounts/accounts.tq.options';
import CustomAlertDialog from '@/components/custom/custom-alert-dialog';
import AccountMembersField from '@/components/accounts/account-members-field';
import type { User } from '@/features/user/user.interface';
import { useAccount } from '@/context/account-context';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import { isAccountMembersEnabled } from '@/lib/data';

export default function AccountDetailPage() {
  const navigate = useNavigate();
  const params = useParams();
  const id = params.id as string;
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();
  const { selectedAccountID, setSelectedAccountID } =
    useAccount();

  const { data: account, isPending: isAccountPending } =
    useQuery(accountByIDQueryOptions(id));

  const isOwner = account?.isOwner ?? false;

  const form = useForm<z.infer<typeof createAccountSchema>>(
    {
      resolver: zodResolver(createAccountSchema),
      defaultValues: {
        name: '',
        type: '',
        description: '',
      },
    }
  );

  const [membersToInvite, setMembersToInvite] = useState<
    User[]
  >([]);
  const [
    queuedCancelledInvites,
    setQueuedCancelledInvites,
  ] = useState<string[]>([]);
  const [queuedRemovedMembers, setQueuedRemovedMembers] =
    useState<string[]>([]);

  const handleInvite = (user: User) => {
    setMembersToInvite((prev) => [...prev, user]);
  };

  const handleRemoveInvite = (userID: string) => {
    setMembersToInvite((prev) =>
      prev.filter((member) => member.id !== userID)
    );
  };

  const handleQueueCancelInvitation = (
    invitationId: string
  ) => {
    if (!queuedCancelledInvites.includes(invitationId)) {
      setQueuedCancelledInvites([
        ...queuedCancelledInvites,
        invitationId,
      ]);
    }
  };

  const handleUnqueueCancelInvitation = (
    invitationId: string
  ) => {
    setQueuedCancelledInvites(
      queuedCancelledInvites.filter(
        (id) => id !== invitationId
      )
    );
  };

  const handleQueueRemoveMember = (userId: string) => {
    if (!queuedRemovedMembers.includes(userId)) {
      setQueuedRemovedMembers([
        ...queuedRemovedMembers,
        userId,
      ]);
    }
  };

  const handleUnqueueRemoveMember = (userId: string) => {
    setQueuedRemovedMembers(
      queuedRemovedMembers.filter((id) => id !== userId)
    );
  };

  const {
    mutate: editAccountMutation,
    isPending: isEditPending,
  } = useMutation({
    mutationFn: (
      values: z.infer<typeof updateAccountSchema>
    ) =>
      editAccount(id, {
        ...values,
        emails: membersToInvite.map(
          (member) => member.email
        ),
        cancelInvitationIds: queuedCancelledInvites,
        removeMemberIds: queuedRemovedMembers,
      }),
    onMutate: (values) => {
      if (!values.isDropdown && id === selectedAccountID) {
        setSelectedAccountID('');
      }
    },
    onSuccess: (data) => {
      void queryClient.invalidateQueries({
        queryKey: accountByIDQueryOptions(id).queryKey,
      });
      toast.success(
        (data as { responseMessage: string })
          .responseMessage
      );
      form.reset();
      void navigate('/settings/accounts');
    },
    onError: (error) => {
      if (
        error instanceof ApiError &&
        error.status >= 400 &&
        error.status <= 499
      ) {
        toast.warning(error.message);
        return;
      }
      toast.error(error.message);
    },
  });

  const {
    mutate: deleteAccountMutation,
    isPending: isDeletePending,
  } = useMutation({
    mutationFn: (id: string) => deleteAccount(id),
    onSuccess: (data) => {
      queryClient.removeQueries({
        queryKey: accountByIDQueryOptions(id).queryKey,
      });
      if (id === selectedAccountID) {
        setSelectedAccountID('');
      }
      toast.success(
        (data as { responseMessage: string })
          .responseMessage
      );
      void navigate('/settings/accounts');
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  async function onSubmit(
    values: z.infer<typeof updateAccountSchema>
  ) {
    editAccountMutation(values);
  }

  useEffect(() => {
    if (!account || isAccountPending) return;
    setTimeout(() => {
      form.reset({
        name: account.name || '',
        type: account.type.toLowerCase() || '',
        description: account.description || '',
        isDropdown: account.isDropdown || 0,
      });
    }, 50);

    return () => {
      // eslint-disable-next-line react/set-state-in-effect
      setMembersToInvite([]);
      setQueuedCancelledInvites([]);
      setQueuedRemovedMembers([]);
    };
  }, [account, isAccountPending, form]);

  const isLoading = useMemo(() => {
    return (
      isEditPending || isDeletePending || isAccountPending
    );
  }, [isEditPending, isDeletePending, isAccountPending]);

  return (
    <main
      className={cn(
        'flex flex-col space-y-2 md:space-y-4 overflow-y-auto',
        isMobile ? 'h-screen pb-31' : 'pb-4'
      )}
    >
      <section className="p-3 space-y-4">
        <div className="flex flex-row space-x-2 items-center">
          {isOwner ? (
            <>
              <TypographyH3>Edit Account</TypographyH3>
              <CustomAlertDialog
                isDisabled={isLoading}
                trigger={
                  <Trash2
                    size={24}
                    className="text-red-500"
                  />
                }
                title="Are you sure?"
                description={
                  <>
                    This will permanently delete this
                    account, and all transactions linked to
                    this account.
                    <br /> <br />
                    <span className="font-semibold text-md">
                      This action cannot be undone.
                    </span>
                  </>
                }
                confirmMessage="Yes, I'm sure"
                onConfirm={() => deleteAccountMutation(id)}
              />
            </>
          ) : (
            <div
              onClick={() => navigate(-1)}
              className="flex items-center cursor-pointer"
            >
              <ChevronLeft className="mr-2" size={22} />
              <TypographyH3>Edit Account</TypographyH3>
            </div>
          )}
        </div>
        <Form {...form}>
          <form
            className="flex flex-col space-y-4"
            onSubmit={form.handleSubmit(onSubmit)}
          >
            <FormField
              control={form.control}
              name="name"
              disabled={isLoading || !isOwner}
              render={({ field }) => (
                <FormItem className="-space-y-1">
                  <FormLabel>Account Name</FormLabel>
                  <FormControl>
                    <Input
                      required
                      placeholder="Account Name..."
                      {...field}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem className="-space-y-1">
                  <FormLabel>Account Type</FormLabel>
                  <FormControl>
                    <Select
                      onValueChange={(value) =>
                        field.onChange(value ?? '')
                      }
                      value={field.value}
                      disabled={isLoading || !isOwner}
                    >
                      <SelectTrigger className="w-full h-9">
                        <SelectValue placeholder="Select Account Type..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cash">
                          Cash
                        </SelectItem>
                        <SelectItem value="digital">
                          Digital
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              disabled={isLoading || !isOwner}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Description..."
                      {...field}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="isDropdown"
              disabled={isLoading || !isOwner}
              render={({ field }) => (
                <FormItem className="flex items-center">
                  <FormControl>
                    <Checkbox
                      checked={field.value === 1}
                      onCheckedChange={(checked) => {
                        field.onChange(checked ? 1 : 0);
                      }}
                      disabled={isLoading || !isOwner}
                    />
                  </FormControl>
                  <FormLabel>Add to Dropdown</FormLabel>
                </FormItem>
              )}
            />
            {!isAccountPending &&
              account &&
              isAccountMembersEnabled && (
                <div className="grid gap-1.5">
                  <Label className="text-md font-medium">
                    Account Members
                  </Label>
                  <AccountMembersField
                    account={account}
                    membersToInvite={membersToInvite}
                    onInvite={handleInvite}
                    onRemoveInvite={handleRemoveInvite}
                    isDisabled={isLoading}
                    canManage={isOwner}
                    queuedRemovedMembers={
                      queuedRemovedMembers
                    }
                    queuedCancelledInvites={
                      queuedCancelledInvites
                    }
                    onRemoveMember={handleQueueRemoveMember}
                    onUndoRemoveMember={
                      handleUnqueueRemoveMember
                    }
                    onCancelInvitation={
                      handleQueueCancelInvitation
                    }
                    onUndoCancelInvitation={
                      handleUnqueueCancelInvitation
                    }
                  />
                </div>
              )}
            {isOwner && (
              <div className="flex flex-row justify-between">
                <Button
                  onClick={() => navigate(-1)}
                  className="bg-red-500"
                  disabled={isLoading}
                  type="button"
                >
                  Cancel
                </Button>
                <Button
                  className="space-x-2"
                  type="submit"
                  disabled={isLoading}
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
      </section>
    </main>
  );
}
