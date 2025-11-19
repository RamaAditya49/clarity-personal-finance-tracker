import React from "react";
import { DateRange } from "react-day-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Calendar as CalendarIcon, X } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
export interface Filters {
  type: "all" | "income" | "expense";
  category: string;
  dateRange?: DateRange;
}
interface TransactionFiltersProps {
  filters: Filters;
  onFilterChange: (newFilters: Filters) => void;
  allCategories: string[];
}
export function TransactionFilters({
  filters,
  onFilterChange,
  allCategories,
}: TransactionFiltersProps) {
  const handleTypeChange = (value: string) => {
    onFilterChange({ ...filters, type: value as Filters["type"] });
  };
  const handleCategoryChange = (value: string) => {
    onFilterChange({ ...filters, category: value });
  };
  const handleDateChange = (dateRange?: DateRange) => {
    onFilterChange({ ...filters, dateRange });
  };
  const resetFilters = () => {
    onFilterChange({
      type: "all",
      category: "all",
      dateRange: undefined,
    });
  };
  const isFiltered =
    filters.type !== "all" ||
    filters.category !== "all" ||
    !!filters.dateRange;
  return (
    <div className="flex flex-col md:flex-row items-center gap-4 p-4 bg-card border rounded-lg">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 w-full">
        <Select value={filters.type} onValueChange={handleTypeChange}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="income">Income</SelectItem>
            <SelectItem value="expense">Expense</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filters.category} onValueChange={handleCategoryChange}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {allCategories.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              id="date"
              variant={"outline"}
              className={cn(
                "w-full justify-start text-left font-normal",
                !filters.dateRange && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {filters.dateRange?.from ? (
                filters.dateRange.to ? (
                  <>
                    {format(filters.dateRange.from, "LLL dd, y")} -{" "}
                    {format(filters.dateRange.to, "LLL dd, y")}
                  </>
                ) : (
                  format(filters.dateRange.from, "LLL dd, y")
                )
              ) : (
                <span>Pick a date range</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              initialFocus
              mode="range"
              defaultMonth={filters.dateRange?.from}
              selected={filters.dateRange}
              onSelect={handleDateChange}
              numberOfMonths={2}
            />
          </PopoverContent>
        </Popover>
      </div>
      {isFiltered && (
        <Button variant="ghost" onClick={resetFilters} className="w-full md:w-auto">
          <X className="mr-2 h-4 w-4" />
          Reset
        </Button>
      )}
    </div>
  );
}