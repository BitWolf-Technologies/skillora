import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:dio/dio.dart';
import 'package:skillora/providers/providers.dart';
import 'package:skillora/core/api.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:skillora/main.dart' as app;

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();
  testWidgets(
    'real backend demo, discovery, enrollment and persistent lesson completion',
    (tester) async {
      app.main();
      String network = 'No request captured';
      Future<void> waitFor(Finder finder) async {
        for (var i = 0; i < 100; i++) {
          await tester.pump(const Duration(milliseconds: 300));
          if (finder.evaluate().isNotEmpty) {
            return;
          }
        }
        debugPrint(
          'Visible mobile text: ${tester.widgetList<Text>(find.byType(Text)).map((w) => w.data).whereType<String>().join(' | ')}',
        );
        expect(
          finder,
          findsWidgets,
          reason:
              '$network. Visible text: ${tester.widgetList<Text>(find.byType(Text)).map((w) => w.data).whereType<String>().join(' | ')}',
        );
      }

      await waitFor(find.text('Try Live Demo'));
      final container = ProviderScope.containerOf(
        tester.element(find.byType(app.SkilloraApp)),
      );
      container
          .read(apiProvider)
          .dio
          .interceptors
          .add(
            InterceptorsWrapper(
              onRequest: (o, h) {
                network = '${o.method} ${o.path} started';
                h.next(o);
              },
              onResponse: (r, h) {
                network =
                    '${r.requestOptions.method} ${r.requestOptions.path} returned ${r.statusCode}';
                h.next(r);
              },
              onError: (e, h) {
                network =
                    '${e.requestOptions.method} ${e.requestOptions.path}: ${e.response?.statusCode} ${errorMessage(e)}';
                h.next(e);
              },
            ),
          );
      await tester.ensureVisible(find.text('Try Live Demo'));
      await tester.tap(find.text('Try Live Demo'));
      await waitFor(find.text('WELCOME BACK, ALEX'));
      await tester.tap(find.text('Explore').last);
      await waitFor(find.byType(TextField));
      await tester.enterText(find.byType(TextField).first, 'Typography');
      await tester.tap(find.byTooltip('Search courses'));
      await waitFor(find.text('Typography for digital products'));
      await tester.ensureVisible(find.text('Typography for digital products'));
      await tester.tap(find.text('Typography for digital products').first);
      await waitFor(find.text('Enrol in this course'));
      await tester.ensureVisible(find.text('Enrol in this course'));
      await tester.tap(find.text('Enrol in this course'));
      await waitFor(find.byKey(const ValueKey('lesson-player')));
      await tester.scrollUntilVisible(
        find.text('Mark complete & continue'),
        450,
        maxScrolls: 20,
      );
      await tester.ensureVisible(find.text('Mark complete & continue'));
      await tester.tap(find.text('Mark complete & continue'));
      await waitFor(find.text('Research & discovery'));
      await tester.scrollUntilVisible(
        find.text('Foundation check-in'),
        450,
        maxScrolls: 20,
      );
      await tester.tap(find.text('Foundation check-in'));
      await waitFor(find.text('Begin knowledge check'));
      await tester.ensureVisible(find.text('Begin knowledge check'));
      await tester.tap(find.text('Begin knowledge check'));
      await waitFor(find.text('A clear problem and measurable outcome'));
      for (final answer in [
        'A clear problem and measurable outcome',
        'True',
        'Use customer evidence and explain the tradeoffs',
      ]) {
        await tester.scrollUntilVisible(find.text(answer), 350, maxScrolls: 20);
        await tester.pumpAndSettle();
        await tester.tap(find.text(answer));
        await tester.pumpAndSettle();
      }
      await tester.scrollUntilVisible(
        find.text('Submit answers'),
        350,
        maxScrolls: 20,
      );
      await tester.pumpAndSettle();
      expect(find.text('3 of 3 answered'), findsOneWidget);
      final submitButton = find.ancestor(
        of: find.text('Submit answers'),
        matching: find.byType(FilledButton),
      );
      await tester.ensureVisible(submitButton);
      await tester.pumpAndSettle();
      expect(tester.widget<FilledButton>(submitButton).onPressed, isNotNull);
      await tester.tap(submitButton);
      await waitFor(find.text('100%'));
      expect(find.text('100%'), findsOneWidget);
      await tester.tap(find.byTooltip('Back'));
      await waitFor(find.byKey(const ValueKey('lesson-player')));
      await tester.scrollUntilVisible(
        find.textContaining('% complete · Includes required assessments'),
        450,
        maxScrolls: 20,
      );
      await waitFor(find.text('22% complete · Includes required assessments'));
      expect(tester.takeException(), isNull);
    },
  );
}
