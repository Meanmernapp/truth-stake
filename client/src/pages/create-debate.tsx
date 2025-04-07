import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const formSchema = z.object({
  title: z.string().min(10, "Title must be at least 10 characters").max(100, "Title must be less than 100 characters"),
  description: z.string().min(20, "Description must be at least 20 characters").max(500, "Description must be less than 500 characters"),
  category: z.string().min(1, "Please select a category"),
  endTime: z.date().min(new Date(), "End time must be in the future"),
});

type FormValues = z.infer<typeof formSchema>;

const categories = [
  "POLITICS",
  "ECONOMICS",
  "TECHNOLOGY",
  "SCIENCE",
  "PHILOSOPHY",
  "CULTURE",
  "ENVIRONMENT",
  "EDUCATION",
  "HEALTH",
];

export default function CreateDebate() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Mock user for now
  const currentUser = {
    id: 1,
  };

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "",
      endTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
    },
  });

  const createDebateMutation = useMutation({
    mutationFn: async (values: FormValues) => {
      return apiRequest("POST", "/api/debates", {
        ...values,
        creatorId: currentUser.id,
      });
    },
    onSuccess: (response) => {
      setIsSubmitting(false);
      const data = response.json();
      toast({
        title: "Debate created",
        description: "Your new debate has been successfully created.",
      });
      navigate(`/debates/${data.id}`);
    },
    onError: (error: any) => {
      setIsSubmitting(false);
      toast({
        title: "Error",
        description: error.message || "Failed to create debate. Please try again.",
        variant: "destructive",
      });
    },
  });

  function onSubmit(values: FormValues) {
    setIsSubmitting(true);
    createDebateMutation.mutate(values);
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h1 className="text-3xl font-bold text-primary mb-8">Create a New Debate</h1>
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Debate Title</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. Universal Basic Income would benefit society" {...field} />
                </FormControl>
                <FormDescription>
                  Create a clear, concise statement that can be argued for or against.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Textarea 
                    placeholder="Provide context and background for the debate..." 
                    className="min-h-32"
                    {...field} 
                  />
                </FormControl>
                <FormDescription>
                  Give participants enough context to understand the scope of the debate.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="endTime"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>End Date & Time</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>Pick a date</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        initialFocus
                        disabled={(date) => date < new Date()}
                      />
                    </PopoverContent>
                  </Popover>
                  <FormDescription>
                    The debate will automatically close at this time.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="border-t border-gray-200 pt-6 mt-6">
            <div className="bg-neutral rounded-lg p-4 mb-6">
              <h3 className="font-bold text-primary mb-2">Debate Rules</h3>
              <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                <li>All arguments must include at least one verifiable citation</li>
                <li>Arguments are subject to AI-powered fact-checking</li>
                <li>Verified arguments earn rewards, disputed ones lose stake</li>
                <li>Personal attacks and off-topic arguments will be removed</li>
                <li>The debate will close automatically at the end time</li>
              </ul>
            </div>
          </div>
          
          <Button 
            type="submit" 
            className="bg-primary hover:bg-primary/80 text-white px-8 py-2"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Creating..." : "Create Debate"}
          </Button>
        </form>
      </Form>
    </div>
  );
}
