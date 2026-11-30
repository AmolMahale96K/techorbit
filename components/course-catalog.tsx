import { Search } from "lucide-react";
import { CourseCard } from "@/components/course-card";
import type { CourseItem } from "@/lib/courses";

type CourseFilters = {
  q: string;
  category: string;
  level: string;
  access: string;
  sort: string;
};

export function CourseCatalog({
  courses,
  categories,
  filters,
}: {
  courses: CourseItem[];
  categories: string[];
  filters: CourseFilters;
}) {
  return (
    <>
      <form className="course-filter-toolbar" action="/courses" method="get">
        <label className="course-search-field">
          <Search size={17} aria-hidden="true" />
          <span className="sr-only">Search courses</span>
          <input name="q" type="search" placeholder="Search courses and topics" defaultValue={filters.q} />
        </label>
        <label className="course-filter-field">
          <span className="sr-only">Filter by category</span>
          <select name="category" defaultValue={filters.category}>
            <option value="">All categories</option>
            {categories.map((category) => <option key={category} value={category}>{category}</option>)}
          </select>
        </label>
        <label className="course-filter-field">
          <span className="sr-only">Filter by level</span>
          <select name="level" defaultValue={filters.level}>
            <option value="">All levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </label>
        <label className="course-filter-field">
          <span className="sr-only">Filter by price</span>
          <select name="access" defaultValue={filters.access}>
            <option value="">Free and premium</option>
            <option value="free">Free</option>
            <option value="paid">Premium</option>
          </select>
        </label>
        <label className="course-filter-field">
          <span className="sr-only">Sort courses</span>
          <select name="sort" defaultValue={filters.sort}>
            <option value="popular">Most popular</option>
            <option value="title">Title A–Z</option>
          </select>
        </label>
        <button className="button button-outline" type="submit">Apply filters</button>
      </form>
      <div className="catalog-toolbar" aria-live="polite">
        <span>{courses.length} {courses.length === 1 ? "learning path" : "learning paths"}</span>
        <span>Choose a roadmap and learn at your own pace</span>
      </div>
      {courses.length > 0 ? (
        <div className="course-grid catalog-grid">{courses.map((course) => <CourseCard key={course.slug} course={course} />)}</div>
      ) : (
        <div className="library-empty">
          <span className="empty-icon"><Search size={22} /></span>
          <h2>No learning paths match those filters.</h2>
          <p>Try a different search or clear the selected filters.</p>
          <a className="button button-outline" href="/courses">Clear filters</a>
        </div>
      )}
    </>
  );
}
