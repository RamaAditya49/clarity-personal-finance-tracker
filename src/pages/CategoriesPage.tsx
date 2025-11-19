import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Toaster, toast } from "sonner";
import { api } from "@/lib/api-client";
import { Category } from "@shared/types";
import { Home, PlusCircle, Pencil, Trash2 } from "lucide-react";
export function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryName, setCategoryName] = useState("");
  const [categoryType, setCategoryType] = useState<"income" | "expense">(
    "expense"
  );
  const fetchCategories = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await api<Category[]>("/api/categories");
      setCategories(data);
    } catch (error) {
      toast.error("Failed to load categories.");
    } finally {
      setIsLoading(false);
    }
  }, []);
  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);
  const handleOpenDialog = (category?: Category) => {
    if (category) {
      setEditingCategory(category);
      setCategoryName(category.name);
      setCategoryType(category.type);
    } else {
      setEditingCategory(null);
      setCategoryName("");
      setCategoryType("expense");
    }
    setIsDialogOpen(true);
  };
  const handleSaveCategory = async () => {
    if (!categoryName.trim()) {
      toast.error("Category name cannot be empty.");
      return;
    }
    const payload = { name: categoryName, type: categoryType };
    try {
      if (editingCategory) {
        await api(`/api/categories/${editingCategory.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        toast.success("Category updated successfully!");
      } else {
        await api("/api/categories", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast.success("Category added successfully!");
      }
      fetchCategories();
      setIsDialogOpen(false);
    } catch (error) {
      toast.error("Failed to save category.");
    }
  };
  const handleDeleteCategory = async (id: string) => {
    try {
      await api(`/api/categories/${id}`, { method: "DELETE" });
      toast.success("Category deleted successfully!");
      fetchCategories();
    } catch (error) {
      toast.error("Failed to delete category.");
    }
  };
  const renderCategoryList = (type: "income" | "expense") => {
    const filtered = categories.filter((c) => c.type === type);
    return (
      <Card>
        <CardHeader>
          <CardTitle className="capitalize">{type} Categories</CardTitle>
          <CardDescription>
            Manage your {type}-related categories.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filtered.length > 0 ? (
            <ul className="space-y-2">
              {filtered.map((cat) => (
                <li
                  key={cat.id}
                  className="flex items-center justify-between p-2 rounded-md hover:bg-muted"
                >
                  <span>{cat.name}</span>
                  <div className="space-x-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleOpenDialog(cat)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will permanently delete the category.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDeleteCategory(cat.id)}
                            className="bg-destructive hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">No {type} categories yet.</p>
          )}
        </CardContent>
      </Card>
    );
  };
  return (
    <div className="min-h-screen bg-muted/40">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-8 md:py-10 lg:py-12">
          <header className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold">Manage Categories</h1>
              <p className="text-lg text-muted-foreground">
                Add, edit, or delete your custom categories.
              </p>
            </div>
            <Button asChild variant="outline">
              <Link to="/" className="flex items-center gap-2">
                <Home className="h-4 w-4" /> Back to Dashboard
              </Link>
            </Button>
          </header>
          <main className="space-y-8">
            <div className="text-right">
              <Button onClick={() => handleOpenDialog()}>
                <PlusCircle className="mr-2 h-4 w-4" /> Add Category
              </Button>
            </div>
            {isLoading ? (
              <div className="grid md:grid-cols-2 gap-8">
                <Skeleton className="h-64" />
                <Skeleton className="h-64" />
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-8">
                {renderCategoryList("income")}
                {renderCategoryList("expense")}
              </div>
            )}
          </main>
        </div>
      </div>
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingCategory ? "Edit Category" : "Add New Category"}
            </DialogTitle>
            <DialogDescription>
              Enter the details for your category below.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Category Name</Label>
              <Input
                id="name"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                placeholder="e.g., Groceries"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="type">Category Type</Label>
              <Select
                value={categoryType}
                onValueChange={(v: "income" | "expense") => setCategoryType(v)}
              >
                <SelectTrigger id="type">
                  <SelectValue placeholder="Select a type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="income">Income</SelectItem>
                  <SelectItem value="expense">Expense</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button onClick={handleSaveCategory}>Save Category</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Toaster richColors position="top-right" />
    </div>
  );
}