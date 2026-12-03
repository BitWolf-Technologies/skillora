class CourseSummary {
  CourseSummary(this.json);
  final Map<String, dynamic> json;
  String get id => json['_id'] as String;
  String get title => json['title'] as String;
  String get instructor =>
      json['instructor']?['name'] as String? ?? 'Skillora educator';
  String get category =>
      json['category']?['name'] as String? ?? 'Professional skills';
  String get color => json['color'] as String? ?? 'violet';
  String get level => json['level'] as String? ?? 'Beginner';
  int get lessonCount => (json['modules'] as List? ?? []).fold(
    0,
    (sum, module) => sum + (module['lessons'] as List).length,
  );
}

List<Map<String, dynamic>> courseLessons(Map course) =>
    (course['modules'] as List? ?? [])
        .expand((m) => (m['lessons'] as List).cast<Map<String, dynamic>>())
        .toList();
String formatMinutes(int minutes) =>
    minutes < 60 ? '$minutes min' : '${minutes ~/ 60}h ${minutes % 60}m';
