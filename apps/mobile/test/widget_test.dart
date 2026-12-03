import 'package:material_ui/material_ui.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:skillora/main.dart';
import 'package:skillora/core/api.dart';
import 'package:skillora/providers/providers.dart';
import 'package:skillora/widgets/common.dart';
import 'package:skillora/models/course.dart';

class SignedOutApi extends SkilloraApi {
  @override
  Future<void> restore() async {}
  @override
  Future<dynamic> get(String path, [Map<String, dynamic>? params]) async =>
      throw StateError('No session');
}

void main() {
  setUp(() {
    SharedPreferences.setMockInitialValues({});
  });
  testWidgets('onboarding explains the demo and moves through the experience', (
    tester,
  ) async {
    await tester.pumpWidget(
      ProviderScope(
        overrides: [apiProvider.overrideWithValue(SignedOutApi())],
        child: const SkilloraApp(),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.text('Make room for your next chapter.'), findsOneWidget);
    await tester.ensureVisible(find.text('Explore the experience'));
    await tester.tap(find.text('Explore the experience'));
    await tester.pumpAndSettle();
    expect(find.text('Small steps. Skills that stay.'), findsOneWidget);
    expect(find.text('Try Live Demo'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
  testWidgets('course tile displays meaningful progress and lesson counts', (
    tester,
  ) async {
    final course = CourseSummary({
      '_id': '1',
      'title': 'Design systems, from the ground up',
      'instructor': {'name': 'Olivia Bennett'},
      'category': {'name': 'Design'},
      'modules': [
        {
          'lessons': [{}, {}],
        },
      ],
    });
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: SingleChildScrollView(
            child: CourseTile(
              course: course,
              progress: const {
                'percent': 50,
                'completedLessons': 1,
                'totalLessons': 2,
              },
            ),
          ),
        ),
      ),
    );
    expect(find.text('50% complete'), findsOneWidget);
    expect(find.text('1/2 lessons'), findsOneWidget);
    expect(find.text('with Olivia Bennett'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
}
