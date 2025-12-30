import { flush, TestBed } from "@angular/core/testing";
import { CoursesService } from "./courses.service";
import { HttpErrorResponse, provideHttpClient } from "@angular/common/http";
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { COURSES, findLessonsForCourse } from "../../../../server/db-data";
import { Course } from "../model/course";

describe('CoursesService', () => {
    let coursesService:CoursesService,
    httpTestingController: HttpTestingController
    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                CoursesService,
                provideHttpClient(),
                provideHttpClientTesting()
            ]
        })

        coursesService = TestBed.inject(CoursesService);
        httpTestingController = TestBed.inject(HttpTestingController);
    })

    it('should retrive all cources', () => {
        coursesService.findAllCourses().subscribe((cources) => {
            expect(cources).toBeTruthy('no cources returned');
            expect(cources.length).toBe(12, 'no cources returned');
            const course = cources.find((cource) => cource.id === 12);
            expect(course.titles.description).toBe("Angular Testing Course"); 
         })

        const req = httpTestingController.expectOne('/api/courses');
        expect(req.request.method).toEqual("GET");
        req.flush({payload: Object.values(COURSES)});
    })

    it('should return the course by id', () => {
        coursesService.findCourseById(12).subscribe((course) => {
            expect(course).toBeTruthy('No course found');
            expect(course.id).toBe(12);
        })

        const req = httpTestingController.expectOne('/api/courses/12');
        expect(req.request.method).toEqual('GET');
        req.flush(COURSES[12]);
    })

    it('should be able to save the course', () => {
        const changes: Partial<Course> = {titles: { description: 'Testing Cources' }};
        coursesService.saveCourse(12, changes).subscribe((course) => {
            expect(course).toBeTruthy();
            expect(course.id).toBe(12);
        })

        const req = httpTestingController.expectOne('/api/courses/12');
        expect(req.request.method).toEqual("PUT");
        expect(req.request.body.titles.description).toEqual(changes.titles.description)

        req.flush({
            ...COURSES[12],
            ...changes
        })
    })

    it('should give an error if save cources fails', () => {
        const changes: Partial<Course> = {titles: { description: 'Testing Cources' }};
        coursesService.saveCourse(12,changes).subscribe({
            next: () => fail('save operation has failed'),
            error: (error:HttpErrorResponse) => {
                expect(error.status).toBe(500);
            }
        })

        const req = httpTestingController.expectOne('/api/courses/12');
        expect(req.request.method).toEqual("PUT");
        req.flush('Save cources failed',{status: 500, statusText: 'Internal server error'});
    })

    it('should find the list of lesson', () => {
        coursesService.findLessons(12).subscribe((lesson) => {
            expect(lesson).toBeTruthy();
            expect(lesson.length).toBe(3);
        })

        const req = httpTestingController.expectOne(req => req.url === '/api/lessons');
        expect(req.request.method).toEqual("GET");
        expect(req.request.params.get('courseId')).toEqual("12");
        expect(req.request.params.get('filter')).toEqual("");
        expect(req.request.params.get('sortOrder')).toEqual("asc");
        expect(req.request.params.get('pageNumber')).toEqual("0");
        expect(req.request.params.get('pageSize')).toEqual("3");

        req.flush({
            payload: findLessonsForCourse(12).slice(0,3)
        })
    })

    afterEach(() => {
        httpTestingController.verify();
    })
})
