import 'package:flutter_test/flutter_test.dart';
import 'package:skillora/models/course.dart';

void main() {
  test('reads a nested course and counts lessons across modules', () {
    final course = CourseSummary({
      '_id': 'course-1',
      'title': 'Design systems',
      'instructor': {'name': 'Olivia Bennett'},
      'category': {'name': 'Design'},
      'modules': [
        {
          'lessons': [
            {'title': 'Start'},
            {'title': 'Build'},
          ],
        },
        {
          'lessons': [
            {'title': 'Reflect'},
          ],
        },
      ],
    });
    expect(course.id, 'course-1');
    expect(course.instructor, 'Olivia Bennett');
    expect(course.category, 'Design');
    expect(course.lessonCount, 3);
    expect(courseLessons(course.json).last['title'], 'Reflect');
  });
  test('formats learning time without rounding away minutes', () {
    expect(formatMinutes(8), '8 min');
    expect(formatMinutes(68), '1h 8m');
  });
}
