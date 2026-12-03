package com.campus.model;

/**
 * Official campus notice published by Faculty or Admin.
 */
public class Notice {
    private final String id;
    private final String title;
    private final String category;
    private final String priority;
    private final String audience;
    private final String postedBy;
    private final String date;
    private final String body;

    public Notice(
            String id,
            String title,
            String category,
            String priority,
            String audience,
            String postedBy,
            String date,
            String body) {
        this.id = id;
        this.title = title;
        this.category = category;
        this.priority = priority;
        this.audience = audience;
        this.postedBy = postedBy;
        this.date = date;
        this.body = body;
    }

    public String getId() { return id; }
    public String getTitle() { return title; }
    public String getCategory() { return category; }
    public String getPriority() { return priority; }
    public String getAudience() { return audience; }
    public String getPostedBy() { return postedBy; }
    public String getDate() { return date; }
    public String getBody() { return body; }
}
